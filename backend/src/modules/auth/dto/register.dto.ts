import { IsEmail, IsString, MinLength, IsOptional, Matches } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RegisterDto {
  @ApiPropertyOptional({ example: "rahul@example.com" })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: "+919876543210" })
  @IsOptional()
  @Matches(/^\+?[1-9]\d{9,14}$/, { message: "Invalid phone number format" })
  phone?: string;

  @ApiProperty({ example: "Rahul Sharma" })
  @IsString()
  name: string;

  @ApiProperty({ example: "SecurePass123!" })
  @IsString()
  @MinLength(8)
  password: string;
}
