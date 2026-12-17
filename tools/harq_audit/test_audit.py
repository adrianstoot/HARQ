"""Run with python -B -m unittest discover -s tools/harq_audit."""
import unittest
from media import audit_media
from package_data import read_json
from works import audit_works, match_work, repetitions


class AuditTests(unittest.TestCase):
    def setUp(self):
        self.row = dict(id="casa-a", nombre_es="Casa A", ciudad="León", pais="España",
                        estado="construida", fechas="1919", pendiente=[], arquitecto="A", coordenadas=None)
        self.work = dict(id="casa-a", title={"es": "Casa A"}, city="Leon", country="España", fecha="1918")

    def test_title_and_town(self):
        self.assertEqual(match_work(self.row, [{**self.work, "id": "otro"}])[0], "existente")
        abroad = {**self.work, "country": "México"}
        self.assertEqual(match_work(self.row, [abroad])[0], "revisar")
        self.assertEqual(match_work(self.row, [{**abroad, "id": "otro"}])[0], "candidata")

    def test_collisions(self):
        self.assertEqual(match_work(self.row, [self.work, self.work])[0], "revisar")
        self.assertEqual(len(repetitions([self.row, {**self.row, "id": "otro"}])), 1)
        self.assertEqual(match_work(self.row, [{**self.work, "title": {"es": "Teatro municipal"}}])[0], "revisar")

    def test_no_silent_replacement(self):
        cat = {"obras": [self.work], "autores": []}
        media = audit_media([], [self.row], {}, [])
        data = audit_works([self.row], cat, media, {})
        self.assertEqual(data["resumen"]["fechas_distintas"], 1)
        self.assertEqual(data["fichas"][0]["origen"]["fechas"], "1919")
        self.assertEqual(self.work["fecha"], "1918")

    def test_system_is_not_a_site(self):
        row = {**self.row, "estado": "sistema (no edificio único)"}
        data = audit_works([row], {"obras": [], "autores": []}, audit_media([], [row], {}, []), {})
        self.assertEqual(data["resumen"]["técnica"], 1)

    def test_index_copy_and_content_copy_are_distinct(self):
        record = {"obra_id": "casa-a", "tipo": "plano", "archivo_o_url": "a.jpg", "grupo": "A"}
        for content, dup, mismatch in ((b"x", 1, 0), (b"y", 0, 1)):
            data = audit_media([record], [self.row], {"a.jpg": b"x", "A/a.jpg": content}, [record])
            self.assertEqual(data["resumen"]["planos"], 1)
            self.assertEqual(data["resumen"]["coincidencias_indices"], 1)
            self.assertEqual(data["resumen"]["copias_identicas"], dup)
            self.assertEqual(data["resumen"]["copias_discrepantes"], mismatch)

    def test_duplicate_json_key(self):
        with self.assertRaises(ValueError):
            read_json(b'{"id":"one","id":"two"}')
