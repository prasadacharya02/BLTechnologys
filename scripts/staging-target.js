const PRODUCTION_MARKER = /prod(?:uction)?/i;
const STAGING_MARKER = /(^|[_-])(?:dev(?:elopment)?|test|stag(?:e|ing)|smoke|sandbox)([_-]|$)/i;

function isStagingDatabaseName(databaseName) {
  if (typeof databaseName !== 'string') return false;
  const name = databaseName.trim();
  return Boolean(name) && !PRODUCTION_MARKER.test(name) && STAGING_MARKER.test(name);
}

module.exports = { isStagingDatabaseName };
