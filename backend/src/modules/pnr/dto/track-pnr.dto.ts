import {
  IsString, IsArray, IsOptional, IsEmail, Matches, IsIn
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class TrackPnrDto {
  @ApiProperty({ example: "2301234567", description: "10-digit PNR number" })
  @IsString()
  @Matches(/^\d{10}$/, { message: "PNR must be exactly 10 digits" })
  pnrNumber: string;

  @ApiPropertyOptional({ example: ["SMS", "Email"] })
  @IsOptional()
  @IsArray()
  @IsIn(["SMS", "Email"], { each: true })
  notificationChannels?: string[];

  @ApiPropertyOptional({ example: "+919876543210" })
  @IsOptional()
  @Matches(/^\+?[1-9]\d{9,14}$/)
  phone?: string;

  @ApiPropertyOptional({ example: "rahul@example.com" })
  @IsOptional()
  @IsEmail()
  email?: string;
}
