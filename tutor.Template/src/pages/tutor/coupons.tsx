import { useState, useEffect } from 'react'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'

export interface Coupon {
  id: string
  code: string
  description: string
  discountType: 'percent' | 'flat'
  discountValue: number
  scope: 'all' | 'specific'
  courseIds: string[]
  maxUses: number | null
  maxUsesPerUser: number | null
  minOrderValue: number
  startsAt: string
  expiresAt: string
  status: 'active' | 'paused' | 'expired'
  uses: number
}

export default function TutorCouponsPage() {
  const [, setCoupons] = useState<Coupon[]>([])

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Course`)
        const data = await response.json()
        if (data.success) {
          // Courses mapping was here
        }
      } catch (error) {
        console.error('Error fetching courses:', error)
      }
    }
    fetchCourses()
  }, [])

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_TUTOR_API_URL}/api/Coupon`)
        const data = await response.json()
        if (data.success) {
          const mapped = data.data.map((c: any) => ({
            id: `cp${c.couponID}`,
            code: c.couponCode,
            description: c.description || '',
            discountType: c.discountType === 'Percentage' ? 'percent' : 'flat',
            discountValue: c.discountValue,
            scope: c.courseID ? 'specific' : 'all',
            courseIds: c.courseID ? [c.courseID.toString()] : [],
            maxUses: c.maxTotalUses,
            maxUsesPerUser: c.maxUsesPerUser,
            minOrderValue: c.minOrderValue || 0,
            startsAt: c.startDate ? c.startDate.slice(0, 10) : '',
            expiresAt: c.expiryDate ? c.expiryDate.slice(0, 10) : '',
            status: c.isActive ? 'active' : 'paused',
            uses: 0
          }))
          setCoupons(mapped)
        }
      } catch (error) {
        console.error('Error fetching coupons:', error)
      }
    }
    fetchCoupons()
  }, [])

  return (
    <TutorPortalLayout title="Coupons">
      <div>Coupons Content Here</div>
    </TutorPortalLayout>
  )
}

export function CouponSheet(_props: any) {
  return null;
}