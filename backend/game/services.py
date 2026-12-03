import re, unicodedata
def normalize_answer(value):
    value=unicodedata.normalize("NFD",value.strip().upper())
    value="".join(ch for ch in value if unicodedata.category(ch)!="Mn")
    return re.sub(r"\\s+"," ",value)
