"""Demo user seed data shape and password policy."""

from seeds.seed_data import DEMO_PASSWORD, SEED_USERS

ROLES = {"founder", "developer", "investor", "designer", "mentor", "student", "admin"}


def test_demo_users_cover_all_roles() -> None:
    roles = {u["role"] for u in SEED_USERS}
    assert roles == ROLES
    assert len(SEED_USERS) == 8


def test_demo_password_documented() -> None:
    assert len(DEMO_PASSWORD) >= 8


def test_each_user_has_login_fields() -> None:
    for u in SEED_USERS:
        assert u["email"].endswith("@demo.btcdemo.com")
        assert u["slug"]
        assert u["id"]
        assert u["name"]
        assert u["role"] in ROLES
