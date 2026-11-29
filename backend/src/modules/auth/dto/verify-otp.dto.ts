import { IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class VerifyOtpDto {
  @ApiProperty({ example: "+919876543210" })
  @IsString()
  identifier: string;

  @ApiProperty({ example: "123456" })
  @IsString()
  code: string;
}
