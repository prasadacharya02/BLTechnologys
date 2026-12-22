const { isStagingDatabaseName } = require('../scripts/staging-target');

describe('staging database target guard', () => {
  test.each(['bltech_staging', 'bltech-stage', 'bltech_test', 'bltech-development', 'bltech_sandbox'])(
    'accepts only named non-production databases (%s)',
    (databaseName) => {
      expect(isStagingDatabaseName(databaseName)).toBe(true);
    }
  );

  test.each(['bltech', 'bltech_prod', 'production', 'prodbltech_staging', 'bltech_production_backup', '', undefined])(
    'rejects production, ambiguous, or missing database names (%s)',
    (databaseName) => {
      expect(isStagingDatabaseName(databaseName)).toBe(false);
    }
  );
});
