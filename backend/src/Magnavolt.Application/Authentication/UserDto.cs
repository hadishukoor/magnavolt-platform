namespace Magnavolt.Application.Authentication;

public record UserDto(
    long Id,
    string Username,
    string Email,
    string Role,
    long? StaffMemberId
);
