class AuthUser {
  final String id;
  final String email;
  final String fullName;
  final String role;
  final bool isActive;

  AuthUser({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
    required this.isActive,
  });

  factory AuthUser.fromJson(Map<String, dynamic> json) => AuthUser(
        id: json['id'] as String,
        email: json['email'] as String,
        fullName: json['fullName'] as String,
        role: json['role'] as String,
        isActive: json['isActive'] as bool? ?? true,
      );
}

class AuthResponse {
  final String token;
  final int expiresInSeconds;
  final AuthUser user;

  AuthResponse({
    required this.token,
    required this.expiresInSeconds,
    required this.user,
  });

  factory AuthResponse.fromJson(Map<String, dynamic> json) => AuthResponse(
        token: json['token'] as String,
        expiresInSeconds: (json['expiresInSeconds'] as num).toInt(),
        user: AuthUser.fromJson(json['user'] as Map<String, dynamic>),
      );
}

class MessageResponse {
  final String message;
  final String? resetToken;

  MessageResponse({required this.message, this.resetToken});

  factory MessageResponse.fromJson(Map<String, dynamic> json) => MessageResponse(
        message: json['message'] as String,
        resetToken: json['resetToken'] as String?,
      );
}

class FamilyMember {
  final String id;
  final String userId;
  final String fullName;
  final String relationship;
  final String? dateOfBirth;
  final String? gender;

  FamilyMember({
    required this.id,
    required this.userId,
    required this.fullName,
    required this.relationship,
    this.dateOfBirth,
    this.gender,
  });

  factory FamilyMember.fromJson(Map<String, dynamic> json) => FamilyMember(
        id: json['id'] as String,
        userId: json['userId'] as String,
        fullName: json['fullName'] as String,
        relationship: json['relationship'] as String,
        dateOfBirth: json['dateOfBirth'] as String?,
        gender: json['gender'] as String?,
      );
}

class NoteItem {
  final String id;
  final String userId;
  final String? title;
  final String content;

  NoteItem({
    required this.id,
    required this.userId,
    this.title,
    required this.content,
  });

  factory NoteItem.fromJson(Map<String, dynamic> json) => NoteItem(
        id: json['id'] as String,
        userId: json['userId'] as String,
        title: json['title'] as String?,
        content: json['content'] as String,
      );
}
