/* generated using openapi-typescript-codegen -- do no edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DistributedBalanceConfig } from './DistributedBalanceConfig';
import type { OrderItem } from './OrderItem';
export type Page_DistributedBalanceConfig_ = {
    countId?: string;
    current?: number;
    maxLimit?: number;
    optimizeCountSql?: boolean;
    orders?: Array<OrderItem>;
    pages?: number;
    records?: Array<DistributedBalanceConfig>;
    searchCount?: boolean;
    size?: number;
    total?: number;
};

