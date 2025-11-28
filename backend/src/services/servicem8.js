const axios = require('axios');

const SERVICEM8_API_BASE = 'https://api.servicem8.com/api_1.0';

class ServiceM8Client {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.client = axios.create({
      baseURL: SERVICEM8_API_BASE,
      headers: {
        'Authorization': `Basic ${Buffer.from(apiKey + ':').toString('base64')}`,
        'Content-Type': 'application/json',
      },
    });
  }

  // Fetch company info - used to verify API connection
  async getCompanyInfo() {
    try {
      const response = await this.client.get('/CompanyContact.json');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('ServiceM8 API Error:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }

  // Fetch jobs for a customer by email
  async getJobsByCustomerEmail(email) {
    try {
      // First, find the client by email
      const clientsResponse = await this.client.get('/Client.json', {
        params: { '$filter': `email eq '${email}'` }
      });

      if (!clientsResponse.data || clientsResponse.data.length === 0) {
        return { success: true, data: [] };
      }

      const clientUuid = clientsResponse.data[0].uuid;

      // Then fetch jobs for this client
      const jobsResponse = await this.client.get('/Job.json', {
        params: { '$filter': `company_uuid eq '${clientUuid}'` }
      });

      return { success: true, data: jobsResponse.data || [] };
    } catch (error) {
      console.error('ServiceM8 API Error:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }

  // Fetch a specific job by UUID
  async getJobByUuid(jobUuid) {
    try {
      const response = await this.client.get(`/Job/${jobUuid}.json`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('ServiceM8 API Error:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }

  // Fetch attachments for a job
  async getJobAttachments(jobUuid) {
    try {
      const response = await this.client.get('/Attachment.json', {
        params: { '$filter': `related_object_uuid eq '${jobUuid}'` }
      });
      return { success: true, data: response.data || [] };
    } catch (error) {
      console.error('ServiceM8 API Error:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }

  // Fetch job notes/activity (can be used for messages)
  async getJobActivity(jobUuid) {
    try {
      const response = await this.client.get('/JobActivity.json', {
        params: { '$filter': `job_uuid eq '${jobUuid}'` }
      });
      return { success: true, data: response.data || [] };
    } catch (error) {
      console.error('ServiceM8 API Error:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }

  // Add a note to a job using the Note endpoint
  async addJobNote(jobUuid, note) {
    try {
      // Use the Note endpoint which is better suited for customer messages
      const response = await this.client.post('/Note.json', {
        related_object: 'job',
        related_object_uuid: jobUuid,
        note: note,
      });
      console.log('ServiceM8 Note created:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('ServiceM8 Add Note Error:', error.response?.data || error.message);
      // Try alternative: JobActivity endpoint
      try {
        const activityResponse = await this.client.post('/JobActivity.json', {
          job_uuid: jobUuid,
          activity_was_scheduled: 0,
          active: 0,
          completed_by_staff_uuid: '',
          activity_notes: note,
        });
        console.log('ServiceM8 JobActivity created:', activityResponse.data);
        return { success: true, data: activityResponse.data };
      } catch (activityError) {
        console.error('ServiceM8 JobActivity Error:', activityError.response?.data || activityError.message);
        return { success: false, error: activityError.response?.data || activityError.message };
      }
    }
  }
}

// Factory function to create client
function createServiceM8Client() {
  const apiKey = process.env.SERVICEM8_API_KEY;
  if (!apiKey) {
    console.warn('SERVICEM8_API_KEY not configured - using mock mode');
    return null;
  }
  return new ServiceM8Client(apiKey);
}

module.exports = { ServiceM8Client, createServiceM8Client };
