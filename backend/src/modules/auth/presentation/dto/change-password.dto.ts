import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @MinLength(1, {
    message: 'Informe sua senha atual.',
  })
  @MaxLength(72)
  currentPassword: string;

  @IsString()
  @MinLength(8, {
    message: 'A nova senha deve ter pelo menos 8 caracteres.',
  })
  @MaxLength(72)
  newPassword: string;
}
