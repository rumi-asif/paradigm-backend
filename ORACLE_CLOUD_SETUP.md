# 🚀 Oracle Cloud NoSQL Setup Guide

## 📋 **Prerequisites**
- Oracle Cloud Free Tier account
- Oracle NoSQL Database Cloud Service instance
- API Key and private key file

## 🔑 **Required Environment Variables**

Create a `.env` file in your project root with the following variables:

```bash
# Oracle Cloud Infrastructure Configuration

# Oracle NoSQL Database Cloud Service
ORACLE_NOSQL_ENDPOINT=https://your-nosql-instance.us-ashburn-1.nosql.oci.oraclecloud.com
ORACLE_COMPARTMENT_ID=ocid1.compartment.oc1..your-compartment-id

# Oracle Cloud Authentication (API Key)
ORACLE_API_KEY_ID=ocid1.apikey.oc1..your-api-key-id
ORACLE_PRIVATE_KEY_PATH=/path/to/your/private-key.pem
ORACLE_FINGERPRINT=your-fingerprint-here
ORACLE_TENANCY_ID=ocid1.tenancy.oc1..your-tenancy-id
ORACLE_USER_ID=ocid1.user.oc1..your-user-id

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Server Configuration
NODE_ENV=development
PORT=3000

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# N8N Integration
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/paradigm
N8N_API_KEY=your-n8n-api-key

# Anthropic AI Integration
ANTHROPIC_API_KEY=your-anthropic-api-key
ANTHROPIC_MODEL=claude-3-sonnet-20240229

# MCP (Model Context Protocol) Configuration
MCP_SERVER_URL=http://localhost:3002
MCP_API_KEY=your-mcp-api-key
```

## 🗄️ **How to Get Oracle Cloud Credentials**

### **Step 1: Get Your Tenancy ID**
1. In Oracle Cloud Console, go to **Administration** → **Tenancy Details**
2. Copy the **Tenancy OCID**

### **Step 2: Get Your User ID**
1. In Oracle Cloud Console, go to **Identity** → **Users**
2. Click on your username
3. Copy the **User OCID**

### **Step 3: Get Your Compartment ID**
1. In Oracle Cloud Console, go to **Identity** → **Compartments**
2. Click on your compartment (usually the root compartment)
3. Copy the **Compartment OCID**

### **Step 4: Create API Key**
1. In Oracle Cloud Console, go to **Identity** → **Users**
2. Click on your username
3. Click **"Generate API Key"**
4. Download the private key file (`.pem` format)
5. Save it securely (e.g., `~/.oci/private-key.pem`)

### **Step 5: Get API Key Fingerprint**
1. In Oracle Cloud Console, go to **Identity** → **Users**
2. Click on your username
3. In the **API Keys** section, copy the **Fingerprint**

### **Step 6: Get NoSQL Database Endpoint**
1. In Oracle Cloud Console, go to **Databases** → **NoSQL Database**
2. Click on your NoSQL database instance
3. Copy the **Service Endpoint**

## 🔧 **Installation & Setup**

### **1. Install Dependencies**
```bash
npm install oracle-nosqldb oci-sdk
```

### **2. Create Environment File**
```bash
cp .env.example .env
# Edit .env with your actual values
```

### **3. Test Connection**
```bash
npm run test:oracle-connection
```

### **4. Create Database Schema**
```bash
npm run setup:oracle-schema
```

## 📊 **Database Schema**

The following tables will be created automatically:

- **users** - User accounts and authentication
- **sessions** - User sessions and JWT tokens
- **groups** - Developer groups and permissions
- **projects** - Project management
- **chats** - Chat conversations
- **knowledge_bases** - Knowledge base articles
- **instructions** - Process instructions
- **files** - File uploads and storage
- **history** - Audit trail and changes

## 🚨 **Security Notes**

1. **Never commit your `.env` file** to version control
2. **Keep your private key secure** - it's like a password
3. **Use environment variables** for all sensitive data
4. **Rotate API keys regularly** for production use
5. **Use least privilege principle** for user permissions

## 🔍 **Troubleshooting**

### **Common Issues:**

1. **"Invalid configuration" error**
   - Check all environment variables are set
   - Verify private key file path is correct

2. **"Authentication failed" error**
   - Verify API key fingerprint
   - Check user has proper permissions
   - Ensure private key is correct

3. **"Connection timeout" error**
   - Check endpoint URL is correct
   - Verify network connectivity
   - Check firewall settings

### **Debug Commands:**
```bash
# Test connection
npm run test:oracle-connection

# Check schema
npm run check:oracle-schema

# View logs
npm run logs:oracle
```

## 📚 **Additional Resources**

- [Oracle NoSQL Cloud Documentation](https://docs.oracle.com/en/cloud/paas/nosql-cloud/)
- [Oracle Cloud Infrastructure Documentation](https://docs.oracle.com/en-us/iaas/Content/home.htm)
- [Node.js Oracle NoSQL Driver](https://www.npmjs.com/package/oracle-nosqldb)

## 🆘 **Need Help?**

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Check Oracle Cloud Console for any service issues
4. Review the application logs for detailed error messages
