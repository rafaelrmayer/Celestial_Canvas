(function (root) {
  const reference = [
    ['Betelgeuse', 'Bellatrix'], ['Betelgeuse', 'Alnitak'],
    ['Bellatrix', 'Mintaka'], ['Mintaka', 'Alnilam'],
    ['Alnilam', 'Alnitak'], ['Mintaka', 'Rigel'],
    ['Alnitak', 'Saiph'], ['Rigel', 'Saiph']
  ];
  const stars = new Set(reference.flat());
  const key = ([a, b]) => [a, b].sort().join('|');
  function validate(edges) {
    if (!Array.isArray(edges) || edges.length > 100 ||
      edges.some(edge => !Array.isArray(edge) || edge.length !== 2 ||
        edge[0] === edge[1] || !edge.every(star => stars.has(star)))) {
      throw new TypeError('Envie até 100 pares de estrelas distintas de Órion.');
    }
    const expected = new Set(reference.map(key));
    const unique = [...new Map(edges.map(edge => [key(edge), edge])).values()];
    const submitted = new Set(unique.map(key));
    return {
      correct: unique.filter(edge => expected.has(key(edge))),
      extra: unique.filter(edge => !expected.has(key(edge))),
      missing: reference.filter(edge => !submitted.has(key(edge))),
      total: reference.length
    };
  }
  if (typeof module === 'object') module.exports = { validate };
  else root.validateOrion = validate;
})(globalThis);
