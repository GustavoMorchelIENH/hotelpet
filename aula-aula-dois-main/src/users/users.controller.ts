import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, UsuarioAtual } from '../auth/auth.guard';
import type { UsuarioToken } from '../auth/token';
import { usuarioPublico, UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.usersService.login(loginDto);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@UsuarioAtual() usuario: UsuarioToken) {
    return usuarioPublico(await this.usersService.findOne(usuario.id));
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  async atualizarMe(
    @UsuarioAtual() usuario: UsuarioToken,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return usuarioPublico(
      await this.usersService.update(usuario.id, updateUserDto),
    );
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
