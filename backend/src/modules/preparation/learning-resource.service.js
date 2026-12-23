export function recommendLearningResources(prioritizedTopics = []) {
  return prioritizedTopics.slice(0, 8).map((item) => ({
    topic: item.topic,
    priorityLevel: item.priorityLevel,
    searchQuery: `${item.topic} official documentation and interview preparation guide`,
    recommendedPlatforms: ['MDN Web Docs / Official Docs', 'GeeksforGeeks', 'freeCodeCamp'],
    reason: `Recommended to address ${item.priorityLevel.toLowerCase()} priority preparation for ${item.topic}.`,
  }));
}
