USE [Job Recruitment]
GO

DECLARE @DefaultSchema NVARCHAR(MAX) = N'{
  "settings": {
    "name": "Default Application Form",
    "previewFull": false,
    "previewWidth": 480,
    "nesting": true,
    "endpoint": "",
    "method": "post",
    "uniqueId": false,
    "liveValidation": "default",
    "size": "medium",
    "forceLabels": "default",
    "floatPlaceholders": "default",
    "displayErrors": "off",
    "displayMessages": "default"
  },
  "fields": [
    {
      "id": "f1",
      "name": "first_name",
      "type": "text",
      "label": "First name",
      "placeholder": "First name",
      "required": true,
      "columns": 6,
      "description": "Make sure it matches your legal name"
    },
    {
      "id": "f2",
      "name": "last_name",
      "type": "text",
      "label": "Last name",
      "placeholder": "Last name",
      "required": true,
      "columns": 6
    },
    {
      "id": "f3",
      "name": "email",
      "type": "email",
      "label": "Email",
      "placeholder": "Email",
      "required": true,
      "columns": 12,
      "description": "You will receive a confirmation letter to this email."
    },
    {
      "id": "f4",
      "name": "phone",
      "type": "phone",
      "label": "Phone",
      "placeholder": "Phone",
      "required": true,
      "columns": 12
    }
  ]
}';

-- Insert default form for jobs that don't have one
INSERT INTO JobApplicationForms (JobId, FormSchema, CreatedAt, UpdatedAt)
SELECT j.JobId, @DefaultSchema, GETDATE(), GETDATE()
FROM Tracket_Master_job j
LEFT JOIN JobApplicationForms jf ON j.JobId = jf.JobId
WHERE jf.JobId IS NULL;

-- Print number of rows inserted
PRINT 'Inserted ' + CAST(@@ROWCOUNT AS VARCHAR) + ' default forms.';
GO
