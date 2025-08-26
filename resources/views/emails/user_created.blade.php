<!DOCTYPE html>
<html>
<head>
    <title>Welcome Email</title>
</head>
<body>
    <h1>Welcome, {{ $user->name }}</h1>
    <p>Your account has been created successfully!</p>
    <p>To complete your registration, please create a password by clicking the link below:</p>
    <a href="{{ $passwordLink }}">Create Password</a>
    <p>Thank you for joining us!</p>
</body>
</html>
