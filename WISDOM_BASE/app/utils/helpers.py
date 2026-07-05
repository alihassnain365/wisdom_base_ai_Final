def clean_text(value: str) -> str:
    return " ".join(value.split())


def require_text(value: str, field_name: str) -> str:
    cleaned = clean_text(value or "")

    if not cleaned:
        raise ValueError(f"{field_name} is required.")

    return cleaned
