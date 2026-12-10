import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { apiError, ErrorCode } from '../../../common/errors/api-error.js';
import type { Paginated } from '../../../common/pagination/types.js';
import { pageArgs } from '../../../common/pagination/utils/pageArgs.js';
import { paginated } from '../../../common/pagination/utils/paginated.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateRoomDto } from '../dto/create-room.dto.js';
import type { RoomResponseDto } from '../dto/room-response.dto.js';
import type { RoomQueryDto, RoomSortField } from '../dto/room-query.dto.js';
import type { UpdateRoomDto } from '../dto/update-room.dto.js';

const roomInclude = {
  equipment: { select: { key: true }, orderBy: { key: 'asc' } },
} as const;

type RoomWithEquipment = Prisma.RoomGetPayload<{ include: typeof roomInclude }>;

function toResponse({
  equipment,
  createdAt: _c,
  updatedAt: _u,
  ...room
}: RoomWithEquipment): RoomResponseDto {
  return { ...room, equipment: equipment.map((e) => e.key) };
}

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: RoomQueryDto,
    isAdmin: boolean,
  ): Promise<Paginated<RoomResponseDto>> {
    const search = query.search?.trim();
    const conditions: Prisma.RoomWhereInput[] = [];

    // Users never see disabled rooms; admins see them only when asked
    if (!(isAdmin && query.includeInactive))
      conditions.push({ isActive: true });
    if (query.type) conditions.push({ type: query.type });
    if (query.minCapacity)
      conditions.push({ capacity: { gte: query.minCapacity } });
    // MySQL compares case-insensitively by default (utf8mb4_unicode_ci)
    if (search) {
      conditions.push({
        OR: [
          { nameUk: { contains: search } },
          { nameEn: { contains: search } },
        ],
      });
    }
    // The room must have every selected piece of equipment
    for (const key of query.equipment ?? []) {
      conditions.push({ equipment: { some: { key } } });
    }

    const where: Prisma.RoomWhereInput = { AND: conditions };
    const [total, rooms] = await this.prisma.$transaction([
      this.prisma.room.count({ where }),
      this.prisma.room.findMany({
        where,
        include: roomInclude,
        // id as a tie-breaker keeps pages stable when sort values repeat
        orderBy: [sortOrder(query.sortBy, query.sortOrder), { id: 'asc' }],
        ...pageArgs(query),
      }),
    ]);
    return paginated(rooms.map(toResponse), total, query);
  }

  async get(id: string, isAdmin: boolean): Promise<RoomResponseDto> {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: roomInclude,
    });
    if (!room || (!room.isActive && !isAdmin)) throw roomNotFound();
    return toResponse(room);
  }

  async create(dto: CreateRoomDto): Promise<RoomResponseDto> {
    const { equipment = [], ...data } = dto;
    await this.assertEquipmentExists(equipment);
    const room = await this.prisma.room.create({
      data: {
        ...data,
        equipment: { connect: equipment.map((key) => ({ key })) },
      },
      include: roomInclude,
    });
    return toResponse(room);
  }

  async update(id: string, dto: UpdateRoomDto): Promise<RoomResponseDto> {
    const { equipment, ...data } = dto;
    if (
      !(await this.prisma.room.findUnique({
        where: { id },
        select: { id: true },
      }))
    ) {
      throw roomNotFound();
    }
    if (equipment) await this.assertEquipmentExists(equipment);

    const room = await this.prisma.room.update({
      where: { id },
      data: {
        ...data,
        // `set` replaces the whole list, so removing a chip in the admin panel works
        equipment: equipment
          ? { set: equipment.map((key) => ({ key })) }
          : undefined,
      },
      include: roomInclude,
    });
    return toResponse(room);
  }

  async listEquipment(): Promise<string[]> {
    const items = await this.prisma.equipment.findMany({
      orderBy: { key: 'asc' },
    });
    return items.map((e) => e.key);
  }

  private async assertEquipmentExists(keys: string[]): Promise<void> {
    if (!keys.length) return;
    const found = await this.prisma.equipment.count({
      where: { key: { in: keys } },
    });
    if (found !== keys.length) {
      throw new BadRequestException(
        apiError(
          HttpStatus.BAD_REQUEST,
          ErrorCode.UNKNOWN_EQUIPMENT,
          'Unknown equipment key',
        ),
      );
    }
  }
}

function sortOrder(
  field: RoomSortField,
  direction: 'asc' | 'desc',
): Prisma.RoomOrderByWithRelationInput {
  switch (field) {
    case 'nameUk':
      return { nameUk: direction };
    case 'nameEn':
      return { nameEn: direction };
    case 'capacity':
      return { capacity: direction };
    case 'createdAt':
      return { createdAt: direction };
  }
}

function roomNotFound() {
  return new NotFoundException(
    apiError(HttpStatus.NOT_FOUND, ErrorCode.ROOM_NOT_FOUND, 'Room not found'),
  );
}
