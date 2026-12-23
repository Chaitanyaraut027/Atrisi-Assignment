from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.core.config import settings
from app.utils.text_normalization import normalize_text


def match_skills_tfidf(
    student_skills: list[str],
    required_skills: list[str],
    preferred_skills: list[str] | None = None,
) -> dict:
    targets = [s.strip() for s in (required_skills + (preferred_skills or [])) if s.strip()]
    students = [s.strip() for s in student_skills if s.strip()]

    if not targets:
        return {
            "matched_skills": [],
            "related_skills": [],
            "missing_skills": [],
            "matching_method": "tfidf-cosine-similarity",
            "disclaimer": "TF-IDF measures textual similarity only, not practical proficiency.",
        }

    if not students:
        return {
            "matched_skills": [],
            "related_skills": [],
            "missing_skills": targets,
            "matching_method": "tfidf-cosine-similarity",
            "disclaimer": "TF-IDF measures textual similarity only, not practical proficiency.",
        }

    norm_students = [normalize_text(s) for s in students]
    norm_targets = [normalize_text(t) for t in targets]

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), analyzer="char_wb")
    matrix = vectorizer.fit_transform(norm_students + norm_targets)
    student_vecs = matrix[: len(norm_students)]
    target_vecs = matrix[len(norm_students) :]

    sim_matrix = cosine_similarity(target_vecs, student_vecs)
    threshold = settings.ML_TFIDF_SIMILARITY_THRESHOLD
    related_threshold = max(0.25, threshold - 0.15)

    matched_skills = []
    related_skills = []
    missing_skills = []

    for i, target in enumerate(targets):
        best_idx = int(sim_matrix[i].argmax())
        best_score = float(sim_matrix[i][best_idx])

        if best_score >= threshold:
            matched_skills.append(
                {
                    "required_skill": target,
                    "matched_student_skill": students[best_idx],
                    "similarity": round(best_score, 4),
                }
            )
        elif best_score >= related_threshold:
            related_skills.append(
                {
                    "required_skill": target,
                    "matched_student_skill": students[best_idx],
                    "similarity": round(best_score, 4),
                }
            )
        else:
            missing_skills.append(target)

    return {
        "matched_skills": matched_skills,
        "related_skills": related_skills,
        "missing_skills": missing_skills,
        "matching_method": "tfidf-cosine-similarity",
        "disclaimer": "TF-IDF measures textual similarity only, not practical proficiency.",
    }
