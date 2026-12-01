import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { BookingsModule } from "./bookings/bookings.module";
import { BorrowRequestsModule } from "./borrow-requests/borrow-requests.module";
import { BooksModule } from "./books/books.module";
import { GenresModule } from "./genres/genres.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    BooksModule,
    GenresModule,
    BorrowRequestsModule,
    BookingsModule,
  ],
})
export class AppModule {}
