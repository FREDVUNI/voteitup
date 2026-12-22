import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable()
export class PlansService {
  constructor(private prisma: PrismaService) {}

  // Public: anyone (including the marketing site, unauthenticated) can list
  // plans, so pricing shown there always matches what the super admin set.
  list() {
    return this.prisma.plan.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async getOne(id: number) {
    const plan = await this.prisma.plan.findUnique({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }
    return plan;
  }

  private async uniqueSlug(name: string, ignoreId?: number): Promise<string> {
    const base = slugify(name) || 'plan';
    let slug = base;
    let suffix = 2;
    for (;;) {
      const existing = await this.prisma.plan.findUnique({ where: { slug } });
      if (!existing || existing.id === ignoreId) {
        return slug;
      }
      slug = `${base}-${suffix}`;
      suffix += 1;
    }
  }

  async create(dto: CreatePlanDto) {
    const slug = await this.uniqueSlug(dto.name);
    return this.prisma.plan.create({
      data: {
        name: dto.name,
        slug,
        priceCents: dto.priceCents,
        interval: dto.interval ?? 'month',
        description: dto.description,
        features: dto.features ?? [],
        isPopular: dto.isPopular ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async update(id: number, dto: UpdatePlanDto) {
    await this.getOne(id);
    const slug = dto.name ? await this.uniqueSlug(dto.name, id) : undefined;
    return this.prisma.plan.update({
      where: { id },
      data: {
        ...dto,
        ...(slug ? { slug } : {}),
      },
    });
  }

  async remove(id: number) {
    await this.getOne(id);
    await this.prisma.plan.delete({ where: { id } });
    return { success: true };
  }
}
