"""Validate an explicitly configured local test target without connecting."""
import os
from urllib.parse import parse_qs, urlparse


def local_postgres_test_url(environ=None):
    source = os.environ if environ is None else environ
    value = source.get("LOCAL_POSTGRES_TEST_URL", "")
    message = "Set LOCAL_POSTGRES_TEST_URL to a direct disposable local Postgres database. No remote or pooler fallback."
    try:
        target = urlparse(value)
        query = parse_qs(target.query, keep_blank_values=True)
        valid = (
            target.scheme in ("postgres", "postgresql")
            and target.hostname in ("localhost", "127.0.0.1", "::1")
            and target.port not in (6432, 6543)
            and len(target.path.strip("/")) > 0
            and not target.fragment
            and not any(key.lower() in ("host", "hostaddr", "port", "dbname", "service", "servicefile") for key in query)
        )
    except (ValueError, TypeError):
        valid = False
    if not valid:
        raise ValueError(message)
    return value


if __name__ == "__main__":
    # Synthetic inputs only; no database connections or environment values printed.
    for host in ("localhost", "127.0.0.1", "[::1]"):
        value = f"postgresql://synthetic:synthetic@{host}:54322/fund_test"
        assert local_postgres_test_url({"LOCAL_POSTGRES_TEST_URL": value}) == value
    for value in (
        "", "postgresql://example.com/fund_test", "postgresql://localhost:6543/fund_test",
        "postgresql://localhost:6432/fund_test", "postgresql://localhost/",
        "postgresql://localhost:invalid/fund_test", "postgresql://localhost/fund_test?host=example.com",
        "postgresql://localhost/fund_test?service=production", "postgresql://localhost/fund_test?hostaddr=1.2.3.4",
        "postgresql://localhost/fund_test?host=",
    ):
        try:
            local_postgres_test_url({"LOCAL_POSTGRES_TEST_URL": value})
        except ValueError as error:
            assert "synthetic" not in str(error)
        else:
            raise AssertionError("Unsafe test target accepted")
    print("PASS local Postgres target validation; no database connections made")
