/**
 * 积分系统API客户端
 */
export interface PointsBalance {
  userId: string
  balance: number
  status: string
  createTime: string | null
  updateTime: string | null
}

export interface ValidatePointsResult {
  allowed: boolean
  balance: number
}

export interface DeductPointsResult {
  userId: string
  deductedPoints: number
  balance: number
}

export interface RechargeOrder {
  orderId: string
  amount: number
  points: number
  paymentMethod: string
  paymentUrl: string
  status: string
  createTime: string | null
}

export class PointsApi {
  baseUrl: string

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl
  }

  async getBalance(): Promise<PointsBalance> {
    const res = await fetch(`${this.baseUrl}/points/accounts/balance`)
    if (res.status !== 200) {
      throw new Error(`Failed to get balance: ${res.status}`)
    }
    return await res.json()
  }

  async validatePoints(userId: string): Promise<ValidatePointsResult> {
    const res = await fetch(`${this.baseUrl}/points/accounts/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    })
    if (res.status !== 200) {
      throw new Error(`Failed to validate points: ${res.status}`)
    }
    return await res.json()
  }

  async deductPoints(userId: string, duration: number): Promise<DeductPointsResult> {
    const res = await fetch(`${this.baseUrl}/points/accounts/deduct`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, duration })
    })
    if (res.status !== 200) {
      throw new Error(`Failed to deduct points: ${res.status}`)
    }
    return await res.json()
  }

  async createRechargeOrder(
    userId: string,
    amount: number,
    paymentMethod: 'alipay' | 'wechat'
  ): Promise<RechargeOrder> {
    const res = await fetch(`${this.baseUrl}/points/recharge/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, amount, paymentMethod })
    })
    if (res.status !== 200) {
      throw new Error(`Failed to create recharge order: ${res.status}`)
    }
    return await res.json()
  }
}

export const pointsApi = new PointsApi()
