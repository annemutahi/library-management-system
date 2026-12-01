import { Type } from "class-transformer";
import { IsInt, IsDate, Min } from "class-validator";

export class CreateBorrowRequestDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookId!: number;

  @Type(() => Date)
  @IsDate()
  dueDate!: Date;
}
