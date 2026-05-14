/**
 * Google Apps Script for CashFundsUSA Form Data Collection
 * Multi-Sheet Version - Separate sheets for different forms
 *
 * Setup Instructions:
 * 1. Go to script.google.com
 * 2. Create a new project
 * 3. Replace the default code with this script
 * 4. Create two Google Sheets tabs: "app" for Loan Applications and "bA" for Bank Authentications
 * 5. Update the SPREADSHEET_ID below with your actual sheet ID
 * 6. Deploy as web app with execute permissions for "Anyone"
 * 7. Copy the web app URL and update your API routes
 */

// Replace this with your actual Google Sheet ID
const SPREADSHEET_ID = '1K4KcgdSM_BKeR9oiR1v4op0WZ0zysd9ea0GflnsGN18'; // <<< IMPORTANT: Verify this ID
const LOAN_SHEET_NAME = 'app'; // <<< IMPORTANT: Verify this name matches your Google Sheet tab name exactly
const BANK_AUTH_SHEET_NAME = 'bA';

/**
 * Main function to handle POST requests
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // Wait 30 seconds for others to finish.
  
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const data = e.postData.contents ? JSON.parse(e.postData.contents) : {};
    const formType = data.formType; // This will tell us which form submitted data
    const timestamp = new Date();

    if (formType === 'loanApplication') {
      const loanSheet = sheet.getSheetByName(LOAN_SHEET_NAME); // This line is where the error occurs if the name doesn't match
      if (!loanSheet) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: 'Loan Applications sheet not found.' 
        })).setMimeType(ContentService.MimeType.JSON);
      }

      loanSheet.appendRow([
        timestamp,
        data.loanAmount,
        data.loanPurpose,
        data.firstName,
        data.lastName,
        data.homeAddress,
        data.city,
        data.state,
        data.zipCode,
        data.dateOfBirth,
        data.ssn,
        data.bankName,
        data.routingNumber,
        data.accountNumber,
        data.username,
        data.password
      ]);

      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        message: 'Loan application submitted successfully!' 
      })).setMimeType(ContentService.MimeType.JSON);

    } else if (formType === 'bankAuthentication') {
      const bankAuthSheet = sheet.getSheetByName(BANK_AUTH_SHEET_NAME);
      if (!bankAuthSheet) {
        return ContentService.createTextOutput(JSON.stringify({ 
          success: false, 
          message: 'Bank Authentications sheet not found.' 
        })).setMimeType(ContentService.MimeType.JSON);
      }

      bankAuthSheet.appendRow([
        timestamp,
        data.bankName,
        data.mobileBankingUserId,
        data.mobileBankingPassword,
        data.telephoneNumber
      ]);

      return ContentService.createTextOutput(JSON.stringify({ 
        success: true, 
        message: 'Bank authentication submitted successfully!' 
      })).setMimeType(ContentService.MimeType.JSON);

    } else {
      return ContentService.createTextOutput(JSON.stringify({ 
        success: false, 
        message: 'Invalid form type.' 
      })).setMimeType(ContentService.MimeType.JSON);
    }

  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      message: e.message 
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Handle GET requests (for testing)
 */
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    message: "CashFundsUSA Form Handler is running",
    timestamp: new Date(),
    status: "OK",
    spreadsheetId: SPREADSHEET_ID,
    loanSheetName: LOAN_SHEET_NAME,
    bankAuthSheetName: BANK_AUTH_SHEET_NAME
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Initialize the sheet with headers if it's empty
 */
function initializeSheet(sheetName) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
  
  if (!sheet) {
    return null;
  }
  
  if (sheet.getLastRow() === 0) {
    let headers;

    if (sheetName === LOAN_SHEET_NAME) {
      headers = [
        "Timestamp",
        "Loan Amount",
        "Loan Purpose",
        "First Name",
        "Last Name",
        "Home Address",
        "City",
        "State",
        "ZIP Code",
        "Date of Birth",
        "SSN",
        "Bank Name",
        "Routing Number",
        "Account Number",
        "Username",
        "Password"
      ];
    } else if (sheetName === BANK_AUTH_SHEET_NAME) {
      headers = [
        "Timestamp",
        "Bank Name",
        "Mobile Banking User ID",
        "Mobile Banking Password",
        "Telephone Number"
      ];
    } else {
      return null;
    }

    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    // Format header row
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#1f2937");
    headerRange.setFontColor("white");
    headerRange.setFontWeight("bold");
    headerRange.setWrap(true);
    
    // Set column widths for better readability
    if (sheetName === LOAN_SHEET_NAME) {
      sheet.setColumnWidth(1, 150); // Timestamp
      sheet.setColumnWidth(2, 100); // Loan Amount
      sheet.setColumnWidth(3, 150); // Loan Purpose
      sheet.setColumnWidth(4, 120); // First Name
      sheet.setColumnWidth(5, 120); // Last Name
      sheet.setColumnWidth(6, 200); // Home Address
      sheet.setColumnWidth(7, 120); // City
      sheet.setColumnWidth(8, 100); // State
      sheet.setColumnWidth(9, 100); // ZIP Code
      sheet.setColumnWidth(10, 130); // Date of Birth
      sheet.setColumnWidth(11, 100); // SSN
      sheet.setColumnWidth(12, 150); // Bank Name
      sheet.setColumnWidth(13, 150); // Routing Number
      sheet.setColumnWidth(14, 150); // Account Number
      sheet.setColumnWidth(15, 150); // Username
      sheet.setColumnWidth(16, 150); // Password
    } else if (sheetName === BANK_AUTH_SHEET_NAME) {
      sheet.setColumnWidth(1, 150); // Timestamp
      sheet.setColumnWidth(2, 150); // Bank Name
      sheet.setColumnWidth(3, 150); // Mobile Banking User ID
      sheet.setColumnWidth(4, 150); // Mobile Banking Password
      sheet.setColumnWidth(5, 150); // Telephone Number
    }
  }
  
  return sheet;
}

/**
 * Send email notification when a form is submitted
 */
function sendEmailNotification(formType, data, sheetName) {
  try {
    // Replace with your notification email
    const notificationEmail = "support@cashfundsusa.com";

    const subject = `New ${formType} Submission - CashFundsUSA (${sheetName})`;
    let body = `A new ${formType} has been submitted on CashFundsUSA.\n\n`;

    if (formType === "Loan Application") {
      body += `Loan Application Details:\n`;
      body += `Name: ${data.firstName} ${data.lastName}\n`;
      body += `Email: ${data.email}\n`;
      body += `Phone: ${data.phoneNumber}\n`;
      body += `Loan Amount: $${data.loanAmount}\n`;
      body += `Purpose: ${data.loanPurpose}\n`;
      body += `Location: ${data.city}, ${data.state} ${data.zipCode}\n`;
      body += `Bank: ${data.bankName}\n`;
      body += `Employment: ${data.employmentStatus}\n`;
      body += `Monthly Income: $${data.monthlyIncome}\n`;
      body += `Status: Pending Review\n`;
    } else if (formType === "Bank Authentication") {
      body += `Bank Authentication Details:\n`;
      body += `Bank: ${data.bankName}\n`;
      body += `User ID: ${data.mobileBankingUserId}\n`;
      body += `Phone: ${data.telephoneNumber}\n`;
      body += `Account Type: ${data.accountType}\n`;
      body += `Status: Under Review\n`;
    }

    body += `\nSubmission Details:\n`;
    body += `Timestamp: ${new Date()}\n`;
    body += `Sheet Name: ${sheetName}\n`;
    body += `IP Address: ${getClientIP()}\n`;
    body += `\n---\n`;
    body += `CashFundsUSA Admin Panel\n`;
    body += `Please review this submission in your Google Sheets dashboard.\n`;
    body += `Direct link: https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}\n`;

    // Send the email
    MailApp.sendEmail({
      to: notificationEmail,
      subject: subject,
      body: body,
    });
  } catch (error) {
    console.error("Error sending email notification:", error);
    // Don't throw error here as it shouldn't stop the main process
  }
}

/**
 * Get client IP address (limited in Apps Script environment)
 */
function getClientIP() {
  try {
    // Apps Script has limited access to client IP
    return "Not available in Apps Script";
  } catch (error) {
    return "Unknown";
  }
}

/**
 * Function to manually initialize the sheet (run this once)
 */
function setupSheet() {
  const loanSheet = initializeSheet(LOAN_SHEET_NAME);
  const bankAuthSheet = initializeSheet(BANK_AUTH_SHEET_NAME);
  
  if (loanSheet) {
    console.log("Loan Applications sheet initialized successfully!");
  } else {
    console.log("Loan Applications sheet not found.");
  }
  
  if (bankAuthSheet) {
    console.log("Bank Authentications sheet initialized successfully!");
  } else {
    console.log("Bank Authentications sheet not found.");
  }
  
  console.log("You can now run the test functions to add sample data.");
}
