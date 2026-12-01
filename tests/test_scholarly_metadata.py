"""Regressions for bibliographic attribution in generated bilingual JSON-LD."""

import json
from pathlib import Path
import tempfile
import unittest

import yaml

from scripts import check_localization as localization


class ScholarlyMetadataTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.site = self.root / "build"
        self.person_id = "https://example.test/#person"
        self.orcid = "https://orcid.org/0009-0007-8879-4966"
        (self.root / "_config.yml").write_text(yaml.safe_dump({
            "url": "https://example.test", "author": {"orcid": self.orcid},
        }))
        self.source = localization.Source(self.root / "_publications" / "example.md", {
            "translation_key": "publication.example", "permalink": "/publication/Example",
            "authors_full": ["Jin Su", "Xibin Zhou", "Fajie Yuan"],
        })
        self.person = {
            "@type": "Person", "@id": self.person_id,
            "alternateName": ["Xibin Bayes Zhou"], "sameAs": [self.orcid],
        }
        self.article = {"@type": "ScholarlyArticle", "author": [
            {"@type": "Person", "name": "Jin Su"},
            {"@type": "Person", "name": "Xibin Zhou", "@id": self.person_id, "sameAs": self.orcid},
            {"@type": "Person", "name": "Fajie Yuan"},
        ]}

    def write_pair(self):
        for url in (self.source.url, self.source.zh_url):
            path = self.site / (url.lstrip("/") + ".html")
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("".join(
                '<script type="application/ld+json">' + json.dumps(schema) + "</script>"
                for schema in (self.person, self.article)
            ))

    def errors(self):
        return localization.check_scholarly_metadata(self.root, self.site, [self.source])

    def test_ordered_shared_authors_and_identity_pass_in_both_languages(self):
        self.write_pair()
        self.assertEqual(self.errors(), [])

    def test_author_is_omitted_without_complete_data_and_not_replaced_by_owner(self):
        del self.source.metadata["authors_full"]
        self.source.metadata["authors"] = "J Su, X Zhou, et al."
        del self.article["author"]
        self.write_pair()
        self.assertEqual(self.errors(), [])
        self.article["author"] = {"@type": "Person", "name": "Xibin Zhou"}
        self.write_pair()
        self.assertEqual(sum("omit author" in error for error in self.errors()), 2)

    def test_single_owner_object_and_reordered_chinese_authors_fail(self):
        self.article["author"] = self.article["author"][1]
        self.write_pair()
        self.assertEqual(sum("array of Person" in error for error in self.errors()), 2)
        self.article["author"] = [{"@type": "Person", "name": name} for name in self.source.metadata["authors_full"]]
        self.write_pair()
        path = self.site / "zh/publication/Example.html"
        path.write_text(path.read_text().replace('"Jin Su"', '"SWAP"').replace('"Fajie Yuan"', '"Jin Su"').replace('"SWAP"', '"Fajie Yuan"'))
        errors = self.errors()
        self.assertTrue(any(error.startswith("/zh/publication/Example:") and "names or order" in error for error in errors))
        self.assertFalse(any(error.startswith("/publication/Example:") and "names or order" in error for error in errors))

    def test_malformed_json_alias_and_wrong_orcid_fail(self):
        self.person["alternateName"] = []
        self.person["sameAs"] = []
        self.article["author"][1]["@id"] = "https://example.test/zh/#person"
        self.article["author"][1]["sameAs"] = "https://orcid.org/wrong"
        self.write_pair()
        errors = self.errors()
        self.assertTrue(any("public integration alias" in error for error in errors))
        self.assertTrue(any("configured ORCID" in error for error in errors))
        self.assertTrue(any("reuse the site identity and ORCID" in error for error in errors))
        path = self.site / "publication/Example.html"
        path.write_text(path.read_text().replace('"@type": "ScholarlyArticle"', '"@type": "ScholarlyArticle",'))
        self.assertTrue(any("invalid JSON-LD" in error for error in self.errors()))

    def test_source_rejects_abbreviations_and_translated_author_copies(self):
        self.source.metadata["title"] = "Example"
        self.source.metadata["authors_full"] = ["J Su", "Xibin Zhou", "et al."]
        self.source.path.parent.mkdir()
        self.source.path.write_text("---\n" + yaml.safe_dump(self.source.metadata) + "---\n")
        data = self.root / "_data"
        data.mkdir()
        (data / "page_translations.yml").write_text(yaml.safe_dump({
            self.source.key: {"title": "中文", "authors_full": ["Someone Else"]},
        }, allow_unicode=True))
        errors = localization.check_sources(self.root)[1]
        self.assertTrue(any("complete ordered names" in error for error in errors))
        self.assertTrue(any("translated fact is not allowed: authors_full" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
