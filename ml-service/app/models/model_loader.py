import json
from pathlib import Path
import joblib
from app.core.config import settings


class ModelRegistry:
    def __init__(self):
        self.job_classifier = None
        self.job_metadata = {"trained": False, "model_version": "untrained"}
        self.topic_classifier = None
        self.topic_metadata = {"trained": False, "model_version": "untrained"}

    def load_all(self):
        artifacts_dir = Path(settings.ML_ARTIFACTS_DIR)
        self.job_classifier, self.job_metadata = self._load_artifact(
            artifacts_dir / "job_classifier.joblib",
            artifacts_dir / "job_classifier_meta.json",
        )
        self.topic_classifier, self.topic_metadata = self._load_artifact(
            artifacts_dir / "topic_classifier.joblib",
            artifacts_dir / "topic_classifier_meta.json",
        )

    def _load_artifact(self, model_path: Path, meta_path: Path):
        if not model_path.exists():
            return None, {"trained": False, "model_version": "untrained"}
        try:
            model = joblib.load(model_path)
            meta = {"trained": True, "model_version": "1.0.0"}
            if meta_path.exists():
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
                meta["trained"] = True
            return model, meta
        except Exception:
            return None, {"trained": False, "model_version": "corrupted"}


registry = ModelRegistry()
