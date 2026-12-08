import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { UsersService } from './users.service.js';

describe('UsersService', () => {
  it('ném ConflictException khi email đã tồn tại', async () => {
    // Mô phỏng database báo lỗi trùng email.
    const repository = {
      create: vi.fn().mockRejectedValue({
        code: '23505',
      }),
    };

    const service = new UsersService(repository);

    const user = {
      email: 'user@example.com',
      name: 'Nguyen Van A',
    };

    await expect(async () => {
      await service.create(user);
    }).rejects.toThrow(ConflictException);

    expect(repository.create).toHaveBeenCalledWith(user);
  });
});