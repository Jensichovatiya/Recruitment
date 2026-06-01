import io

with io.open('add_cand.sql', 'rb') as f:
    text = f.read().decode('utf-16le', errors='ignore')

# strip all non-ascii characters to be absolutely safe
text = ''.join([c for c in text if ord(c) < 128])

idx = text.find('CREATE PROCEDURE')
if idx != -1:
    text = text[idx:]

text = text.replace('CREATE PROCEDURE', 'ALTER PROCEDURE')
text = text.replace("@ResumeUrl = JSON_VALUE(@JsonData, '$.resumeUrl'), @ProfileImage = JSON_VALUE(@JsonData, '$.profileImage'),", "@ResumeUrl = JSON_VALUE(@JsonData, '$.resumeUrl'),")
text = text.replace("BEGIN TRY", "SELECT @ProfileImage = profileImage FROM OPENJSON(@JsonData) WITH (profileImage NVARCHAR(MAX) '$.profileImage');\n    BEGIN TRY")

with io.open('alt_add_cand.sql', 'w', encoding='ascii') as f:
    f.write(text)
