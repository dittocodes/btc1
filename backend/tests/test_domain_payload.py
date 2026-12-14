from app.domain_payload import enrich_domain_payload, slugify


def test_slugify_basic():
    assert slugify("Hello World!") == "hello-world"


def test_enrich_event_slug():
    p = enrich_domain_payload("events", {"title": "My Meetup"}, "evt-x")
    assert p["slug"] == "my-meetup"
    assert p["id"] == "evt-x"


def test_enrich_fund_slug():
    p = enrich_domain_payload("fund_panels", {"name": "NexaPay"}, "fp-1")
    assert p["slug"] == "nexapay"
