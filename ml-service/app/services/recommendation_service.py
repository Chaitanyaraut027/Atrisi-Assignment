from app.schemas.recommendation import RecommendationTopicInput


def rank_topics_baseline(topics: list[RecommendationTopicInput]) -> dict:
    sorted_topics = sorted(topics, key=lambda t: t.priority_score, reverse=True)
    return {
        "ranked_topics": sorted_topics,
        "algorithm": "deterministic-baseline",
        "model_version": "baseline-1.0",
        "note": "Deterministic baseline used; no supervised ranking model trained without historical student outcome data.",
    }
