import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { BookingStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.booking.findMany({
      include: { user: true, space: true },
      orderBy: { startTime: "asc" },
    });
  }

  findSpaces() {
    return this.prisma.space.findMany({
      orderBy: { name: "asc" },
    });
  }

  async create(createBookingDto: CreateBookingDto, userId: number): Promise<unknown>;
  async create(userId: number, createBookingDto: CreateBookingDto): Promise<unknown>;
  async create(
    createBookingDtoOrUserId: CreateBookingDto | number,
    userIdOrCreateBookingDto: number | CreateBookingDto,
  ) {
    const createBookingDto =
      typeof createBookingDtoOrUserId === "number"
        ? (userIdOrCreateBookingDto as CreateBookingDto)
        : createBookingDtoOrUserId;
    const userId =
      typeof createBookingDtoOrUserId === "number"
        ? createBookingDtoOrUserId
        : (userIdOrCreateBookingDto as number);

    const { spaceId, startTime, endTime } = createBookingDto;
    if (endTime <= startTime) {
      throw new BadRequestException("endTime must be after startTime");
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId,
        status: { not: BookingStatus.CANCELLED },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      throw new ConflictException("The space is already booked for the requested time");
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId,
        startTime,
        endTime,
        status: BookingStatus.PENDING,
      },
      include: { user: true, space: true },
    });
  }
}
