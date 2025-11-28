function setNested(obj, path, value) {
  // path: array of keys
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    if (!(key in cur) || typeof cur[key] !== 'object' || cur[key] === null) cur[key] = {};
    cur = cur[key];
  }
  cur[path[path.length - 1]] = value;
}

function isEmptyObject(o) {
  return o && Object.keys(o).length === 0 && o.constructor === Object;
}

module.exports = { setNested, isEmptyObject };
