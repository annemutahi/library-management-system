import { Injectable, NotFoundException } from "@nestjs/common";
import { BorrowStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { calculateFine } from "./fine-calculator";

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { user: true, book: true },
      orderBy: { createdAt: "desc" },
    });
  }

  create(createBorrowRequestDto: CreateBorrowRequestDto, userId: number): unknown;
  create(userId: number, createBorrowRequestDto: CreateBorrowRequestDto): unknown;
  create(
    createBorrowRequestDtoOrUserId: CreateBorrowRequestDto | number,
    userIdOrCreateBorrowRequestDto: number | CreateBorrowRequestDto,
  ) {
    const createBorrowRequestDto =
      typeof createBorrowRequestDtoOrUserId === "number"
        ? (userIdOrCreateBorrowRequestDto as CreateBorrowRequestDto)
        : createBorrowRequestDtoOrUserId;
    const userId =
      typeof createBorrowRequestDtoOrUserId === "number"
        ? createBorrowRequestDtoOrUserId
        : (userIdOrCreateBorrowRequestDto as number);

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: createBorrowRequestDto.bookId,
        dueDate: createBorrowRequestDto.dueDate,
        status: BorrowStatus.PENDING,
      },
      include: { user: true, book: true },
    });
  }

  async update(id: number, updateBorrowRequestDto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }

    const status = updateBorrowRequestDto.status;
    const dueDate = updateBorrowRequestDto.dueDate ?? request.dueDate;
    const returnDate =
      updateBorrowRequestDto.returnDate ??
      (status === BorrowStatus.RETURNED ? new Date() : request.returnDate);

    let fineAmount = request.fineAmount;
    if (status === BorrowStatus.RETURNED && dueDate && returnDate) {
      const ratePerDay = Number(process.env.FINE_RATE_PER_DAY ?? 1);
      fineAmount = calculateFine(dueDate, returnDate, Number.isFinite(ratePerDay) ? ratePerDay : 1);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status,
        ...(updateBorrowRequestDto.dueDate === undefined
          ? {}
          : { dueDate: updateBorrowRequestDto.dueDate }),
        ...(returnDate === undefined ? {} : { returnDate }),
        fineAmount,
      },
      include: { user: true, book: true },
    });
  }
}
