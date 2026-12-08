import {
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';

export interface CreateUserDto {
  email: string;
  name: string;
}

export interface UsersRepository {
  create(user: CreateUserDto): Promise<CreateUserDto>;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject('USERS_REPOSITORY')
    private readonly usersRepository: UsersRepository,
  ) {}

  async create(user: CreateUserDto) {
    try {
      return await this.usersRepository.create(user);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new ConflictException('Email đã tồn tại');
      }

      throw error;
    }
  }
}