import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { Role, BorrowStatus } from "@prisma/client";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { BorrowRequestsService } from "./borrow-requests.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";

interface AuthenticatedRequest {
  user: { sub: number };
}

@Controller("borrow-requests")
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Get("admin")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAllAdmin() {
    return this.borrowRequestsService.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Request() request: AuthenticatedRequest,
    @Body() createBorrowRequestDto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(createBorrowRequestDto, request.user.sub);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateBorrowRequestDto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.update(id, updateBorrowRequestDto);
  }
}
