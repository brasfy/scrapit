"""
Spider mode — discover and scrape linked pages automatically.

Directive format:
  mode: spider           — activates spider mode (or presence of `follow:` key)
  follow:
    selector: 'a.article'  — CSS selector for links to follow
    attr: href             — attribute with the URL (default: href)
    max: 50                — maximum pages to scrape (default: 50)
    same_domain: true      — restrict to same domain as `site` (default: true)
    depth: 1               — link-following depth from index (default: 1)
    incremental: true      — skip URLs visited in previous runs (persistent state)
    parallel: 5            — concurrent requests (default: 1, sequential)

The spider starts at `site`, discovers links matching `selector`,
then scrapes each discovered URL with the same `scrape` spec.
"""

import asyncio
import json
from pathlib import Path
from urllib.parse import urljoin, urlparse

from bs4 import BeautifulSoup

from scraper.scrapers.bs4_scraper import fetch_html, parse_page
from scraper.logger import log

_CHECKPOINTS_DIR = Path("output") / ".checkpoints"
_STATE_DIR = Path("output") / ".scrapit_state"


class Spider:
    def __init__(self, dados: dict, resume: bool = False):
        self.dados = dados
        self.follow = dados.get("follow", {})
        self.max = int(self.follow.get("max", 50))
        self.same_domain = self.follow.get("same_domain", True)
        self.depth = int(self.follow.get("depth", 1))
        self.selector = self.follow.get("selector", "a")
        self.attr = self.follow.get("attr", "href")
        self.base_domain = urlparse(dados["site"]).netloc
        self._resume = resume
        self._incremental = self.follow.get("incremental", False)
        self._parallel = int(self.follow.get("parallel", 1))
        self._exclude_patterns = self.follow.get("exclude", [])

        cache_cfg = dados.get("cache", {})
        throttle_cfg = dados.get("throttle", {})
        if isinstance(throttle_cfg, (int, float)):
            self._delay = float(throttle_cfg)
            self._per_domain = False
        else:
            self._delay = float(throttle_cfg.get("delay", dados.get("delay", 0)))
            self._per_domain = throttle_cfg.get("per_domain", False)

        self._last_request = {}  # domain -> timestamp
        self._locks = {}  # domain -> asyncio.Lock

        self._fetch_kw = dict(
            retries=dados.get("retries", 3),
            timeout=dados.get("timeout", 15),
            headers=dados.get("headers"),
            cookies=dados.get("cookies"),
            proxy=dados.get("proxy"),
            cache_ttl=cache_cfg.get("ttl", 0) if isinstance(cache_cfg, dict) else 0,
            delay=0,  # handled directly by Spider
        )

    def _checkpoint_path(self, directive_name: str) -> Path:
        _CHECKPOINTS_DIR.mkdir(parents=True, exist_ok=True)
        return _CHECKPOINTS_DIR / f"{directive_name}.json"

    def _load_checkpoint(self, directive_name: str) -> dict:
        cp_file = self._checkpoint_path(directive_name)
        if cp_file.exists():
            try:
                data = json.loads(cp_file.read_text())
                return {
                    "completed": set(data.get("completed", [])),
                    "queued": data.get("queued", []),
                    "seen": set(data.get("seen", [])),
                }
            except Exception:
                pass
        return {"completed": set(), "queued": [], "seen": set()}

    def _state_path(self, directive_name: str) -> Path:
        _STATE_DIR.mkdir(parents=True, exist_ok=True)
        return _STATE_DIR / f"{directive_name}.json"

    def _load_state(self, directive_name: str) -> set[str]:
        path = self._state_path(directive_name)
        if path.exists():
            try:
                return set(json.loads(path.read_text()).get("visited", []))
            except Exception:
                pass
        return set()

    def _save_state(self, directive_name: str, visited: set[str]):
        path = self._state_path(directive_name)
        path.write_text(json.dumps({"visited": sorted(visited)}, indent=2))

    def reset_state(self, directive_name: str):
        path = self._state_path(directive_name)
        if path.exists():
            path.unlink()

    def _save_checkpoint(
        self,
        directive_name: str,
        queued: list[dict],
        completed: set[str],
        seen: set[str],
    ):
        cp_file = self._checkpoint_path(directive_name)
        cp_file.write_text(
            json.dumps(
                {
                    "directive": directive_name,
                    "queued": queued,
                    "completed": sorted(completed),
                    "seen": sorted(seen),
                },
                indent=2,
            )
        )

    async def run(self, directive_name: str = "spider", on_result=None) -> list[dict]:
        """
        Recursively crawl pages up to `depth`, discovering new links from each page.
        Returns the list of parsed result dicts.
        """
        completed: set[str] = set()
        visited: set[str] = set()
        seen: set[str] = set()
        results: list[dict] = []

        queue: list[dict] = [{"url": self.dados["site"], "depth": 0}]

        if self._resume:
            checkpoint = self._load_checkpoint(directive_name)
            completed = checkpoint["completed"]
            seen = checkpoint["seen"]
            if checkpoint["queued"]:
                queue = checkpoint["queued"]
            if completed:
                log(f"spider: resuming — skipping {len(completed)} already-scraped URLs")

        if self._incremental:
            visited = self._load_state(directive_name)
            if visited:
                log(f"spider: incremental — skipping {len(visited)} previously visited URLs")

        if not seen:
            seen.add(self.dados["site"])

        while queue and len(completed) < self.max:
            batch = []
            while queue and len(batch) < max(1, self._parallel) and (len(completed) + len(batch)) < self.max:
                item = queue.pop(0)
                url = item["url"]
                depth = int(item["depth"])

                if url in completed:
                    continue
                if self._incremental and url in visited:
                    continue

                batch.append(item)

            if not batch:
                break

            self._save_checkpoint(directive_name, queue + batch, completed, seen)

            if self._parallel > 1:
                batch_results = await self._run_parallel(batch, directive_name, completed, visited, seen, on_result=on_result)
            else:
                batch_results = self._run_sequential(batch, directive_name, completed, visited, seen, on_result=on_result)

            for entry in batch_results:
                if not entry:
                    continue

                result = entry["result"]
                results.append(result)

                current_url = entry["url"]
                current_depth = entry["depth"]
                children = entry["children"]

                if current_depth < self.depth:
                    for child in children:
                        if child in seen:
                            continue
                        if child in completed:
                            continue
                        if self._incremental and child in visited:
                            continue

                        seen.add(child)
                        queue.append({"url": child, "depth": current_depth + 1})

            log(
                f"spider: progress — completed={len(completed)} queued={len(queue)} seen={len(seen)} depth={self.depth}"
            )
            self._save_checkpoint(directive_name, queue, completed, seen)

        if self._incremental:
            self._save_state(directive_name, visited)

        cp = self._checkpoint_path(directive_name)
        if cp.exists():
            cp.unlink()

        return results

    def _run_sequential(
        self,
        batch: list[dict],
        directive_name: str,
        completed: set[str],
        visited: set[str],
        seen: set[str],
        on_result=None,
    ) -> list[dict]:
        results = []
        total = len(batch)

        import time

        for i, item in enumerate(batch, 1):
            url = item["url"]
            current_depth = int(item["depth"])

            try:
                if self._delay > 0:
                    domain = urlparse(url).netloc if self._per_domain else "global"
                    last = self._last_request.get(domain, 0)
                    elapsed = time.time() - last
                    needed = self._delay - elapsed
                    if needed > 0:
                        time.sleep(needed)

                html = fetch_html(url, **self._fetch_kw)

                if self._delay > 0:
                    self._last_request[domain] = time.time()

                soup = BeautifulSoup(html, "html.parser")
                parsed = parse_page(soup, url, self.dados["scrape"], raw_html=html)
                parsed["_source"] = self.dados["site"]

                children = self._discover(soup, url)

                completed.add(url)
                visited.add(url)

                results.append(
                    {
                        "url": url,
                        "depth": current_depth,
                        "result": parsed,
                        "children": children,
                    }
                )

                self._save_checkpoint(directive_name, [], completed, seen)
                log(f"spider: [{i}/{total}] scraped depth={current_depth} {url}")

                if on_result:
                    on_result(parsed, len(completed), self.max)

            except Exception as e:
                log(f"spider: error scraping {url}: {e}", "warning")

        return results

    async def _run_parallel(
        self,
        batch: list[dict],
        directive_name: str,
        completed: set[str],
        visited: set[str],
        seen: set[str],
        on_result=None,
    ) -> list[dict]:
        try:
            import httpx
        except ImportError:
            log("spider: httpx not installed, falling back to sequential", "warning")
            return self._run_sequential(batch, directive_name, completed, visited, seen, on_result=on_result)

        semaphore = asyncio.Semaphore(self._parallel)
        results_map: dict[int, dict] = {}

        async def fetch_one(idx: int, item: dict):
            url = item["url"]
            current_depth = int(item["depth"])

            async with semaphore:
                try:
                    import time

                    if self._delay > 0:
                        domain = urlparse(url).netloc if self._per_domain else "global"
                        lock = self._locks.setdefault(domain, asyncio.Lock())
                        async with lock:
                            last = self._last_request.get(domain, 0)
                            elapsed = time.time() - last
                            if elapsed < 0:
                                elapsed = 0
                            needed = self._delay - elapsed
                            if needed > 0:
                                await asyncio.sleep(needed)
                            self._last_request[domain] = time.time()

                    timeout = self._fetch_kw.get("timeout", 15)
                    headers = self._fetch_kw.get("headers") or {}
                    proxy = self._fetch_kw.get("proxy")

                    client_kwargs = {
                        "headers": headers,
                        "timeout": timeout,
                        "follow_redirects": True,
                    }

                    if proxy:
                        client_kwargs["transport"] = httpx.AsyncHTTPTransport(proxy=proxy)

                    async with httpx.AsyncClient(**client_kwargs) as client:
                        resp = await client.get(url)
                        resp.raise_for_status()
                        html = resp.text

                    soup = BeautifulSoup(html, "html.parser")
                    parsed = parse_page(soup, url, self.dados["scrape"], raw_html=html)
                    parsed["_source"] = self.dados["site"]

                    children = self._discover(soup, url)

                    completed.add(url)
                    visited.add(url)

                    results_map[idx] = {
                        "url": url,
                        "depth": current_depth,
                        "result": parsed,
                        "children": children,
                    }

                    log(f"spider: scraped depth={current_depth} {url}")

                    if on_result:
                        on_result(parsed, len(completed), self.max)

                except Exception as e:
                    log(f"spider: error scraping {url}: {e}", "warning")

        tasks = [fetch_one(i, item) for i, item in enumerate(batch)]
        await asyncio.gather(*tasks)

        self._save_checkpoint(directive_name, [], completed, seen)

        return [results_map[i] for i in sorted(results_map)]

    def _discover(self, soup: BeautifulSoup, base_url: str) -> list[str]:
        seen: set[str] = set()
        urls: list[str] = []

        for el in soup.select(self.selector):
            href = el.get(self.attr)
            if not href or href.startswith(("#", "javascript:", "mailto:")):
                continue

            url = urljoin(base_url, href).split("#")[0]

            if self.same_domain and urlparse(url).netloc != self.base_domain:
                continue

            if url in seen:
                continue

            import re as _re

            should_exclude = False
            for pattern in self._exclude_patterns:
                if _re.search(str(pattern), url):
                    should_exclude = True
                    break

            if should_exclude:
                continue

            seen.add(url)
            urls.append(url)

        return urls
