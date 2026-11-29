import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Counter } from './counter.schema.js';

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 11000
  );
}

@Injectable()
export class CounterService {
  constructor(
    @InjectModel(Counter.name)
    private readonly counters: Model<Counter>,
  ) {}

  async nextId(sequence: string, currentMaximum: number): Promise<number> {
    let counter = await this.counters.findById(sequence).exec();

    if (!counter) {
      try {
        counter = await this.counters.create({
          _id: sequence,
          value: currentMaximum + 1,
        });
        return counter.value;
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;
      }
    }

    const updated = await this.counters
      .findOneAndUpdate(
        { _id: sequence },
        { $inc: { value: 1 } },
        { new: true },
      )
      .exec();
    if (!updated) {
      throw new InternalServerErrorException('No se pudo generar un identificador.');
    }

    return updated.value;
  }
}
