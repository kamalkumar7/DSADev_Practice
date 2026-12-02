import requests
from datetime import date


GRAPHQL_URL = "https://leetcode.com/graphql"

QUERY = """
query {
  activeDailyCodingChallengeQuestion {
    date
    link
    question {
      questionFrontendId
      title
      difficulty
      topicTags { name }
    }
  }
}
"""


def fetch_potd():
    response = requests.post(
        GRAPHQL_URL,
        json={"query": QUERY},
        headers={"Content-Type": "application/json", "Referer": "https://leetcode.com"},
        timeout=10,
    )
    response.raise_for_status()
    data = response.json()["data"]["activeDailyCodingChallengeQuestion"]
    q = data["question"]
    topics = ", ".join(t["name"] for t in q["topicTags"]) or "N/A"
    return {
        "date": data["date"],
        "number": q["questionFrontendId"],
        "title": q["title"],
        "difficulty": q["difficulty"],
        "topics": topics,
        "url": f"https://leetcode.com{data['link']}",
    }
