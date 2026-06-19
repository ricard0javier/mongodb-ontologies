/**
 * Simple MongoDB query syntax highlighter
 * Adds HTML spans with CSS classes for color styling
 */

export function highlightMongoQuery(query: string): string {
  // MongoDB keywords
  const keywords = [
    'db', 'find', 'findOne', 'aggregate', 'match', 'lookup', 'graphLookup',
    'project', 'group', 'sort', 'unwind', 'limit', 'skip', 'count',
    'replaceRoot', 'addFields', 'filter', 'map', 'reduce', 'let', 'pipeline',
    'from', 'localField', 'foreignField', 'as', 'startWith', 'connectFromField',
    'connectToField', 'maxDepth', 'depthField', 'restrictSearchWithMatch',
    'arrayToObject', 'arrayElemAt', 'size', 'sum', 'avg', 'min', 'max',
    'push', 'addToSet', 'first', 'last', 'cond', 'eq', 'ne', 'gt', 'gte',
    'lt', 'lte', 'in', 'nin', 'and', 'or', 'not', 'expr', 'regex', 'text',
    'search', 'range', 'toString', 'meta'
  ];

  let highlighted = query;

  // Highlight MongoDB operators ($match, $lookup, etc.)
  highlighted = highlighted.replace(/(\$\w+)/g, '<span class="operator">$1</span>');

  // Highlight strings (single and double quotes)
  highlighted = highlighted.replace(/"([^"]*?)"/g, '<span class="string">"$1"</span>');
  highlighted = highlighted.replace(/'([^']*?)'/g, '<span class="string">\'$1\'</span>');

  // Highlight numbers
  highlighted = highlighted.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="number">$1</span>');

  // Highlight MongoDB keywords (avoiding already highlighted content)
  keywords.forEach(keyword => {
    const pattern = new RegExp(`\\b(${keyword})\\b(?![^<]*>)`, 'gi');
    highlighted = highlighted.replace(pattern, '<span class="keyword">$1</span>');
  });

  // Highlight property names in dot notation (e.g., properties.level)
  highlighted = highlighted.replace(/\b(\w+):/g, '<span class="property">$1</span>:');

  // Highlight comments (// style)
  highlighted = highlighted.replace(/(\/\/.*$)/gm, '<span class="comment">$1</span>');

  return highlighted;
}

export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
