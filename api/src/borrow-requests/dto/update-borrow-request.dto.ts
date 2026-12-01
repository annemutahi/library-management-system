import { Type } from "class-transformer";
import { IsDate, IsEnum, IsOptional } from "class-validator";
import { BorrowStatus } from "@prisma/client";

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  returnDate?: Date;
}
