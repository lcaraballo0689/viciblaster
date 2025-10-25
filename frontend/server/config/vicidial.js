require('dotenv').config();

module.exports = {
  apiUrl: process.env.VICIDIAL_API_URL || 'http://209.38.233.46/vicidial/non_agent_api.php',
  apiUser: process.env.VICIDIAL_API_USER || 'desarrollo',
  apiPass: process.env.VICIDIAL_API_PASS || 'TEcnologia2020',
  source: process.env.VICIDIAL_SOURCE || 'admin_panel',
};
