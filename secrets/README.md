Create three local secret files before running Compose. Replace every placeholder with a strong unique value. Never commit the contents of this directory.

- mongo_user.txt: MongoDB administrator username
- mongo_password.txt: MongoDB administrator password
- jwt_secret.txt: random JWT signing secret (at least 32 characters)

On Linux, restrict permissions: chmod 600 secrets/*.txt
