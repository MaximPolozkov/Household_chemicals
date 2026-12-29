import ssl
from pathlib import Path

import certifi

CERT_DIR = Path(__file__).resolve().parent / "certs"
CA_FILES = (
    "russian_trusted_root_ca.pem",
    "russian_trusted_sub_ca.pem",
)


def create_max_ssl_context() -> ssl.SSLContext:
    """Доверяет обычным CA и сертификатам Russian Trusted Root/Sub CA.

    Max API использует сертификат, выпущенный НУЦ Минцифры, которого нет в
    стандартном наборе certifi. Сертификаты публичные, их можно скачать с
    https://gu-st.ru/content/lending/.
    """
    context = ssl.create_default_context(cafile=certifi.where())
    for filename in CA_FILES:
        path = CERT_DIR / filename
        if path.exists():
            context.load_verify_locations(cafile=str(path))
    return context


MAX_SSL_CONTEXT = create_max_ssl_context()
