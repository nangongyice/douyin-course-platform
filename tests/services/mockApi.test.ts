import { describe, it, expect, beforeEach } from 'vitest'
import {
  fetchCourseLearningDetail,
  completeLesson,
  addNote,
  addQA,
  fetchMyCourses,
  fetchLearningStats,
  fetchTodayPlans,
  fetchRankings,
  fetchAchievements,
  type CourseLearningDetail
} from '@/services/mockApi'

describe('课程学习详情 API', () => {
  let detail: CourseLearningDetail

  beforeEach(async () => {
    const res = await fetchCourseLearningDetail(1)
    expect(res.code).toBe(200)
    detail = res.data as CourseLearningDetail
  })

  describe('fetchCourseLearningDetail', () => {
    it('应返回正确的课程基本信息', () => {
      expect(detail.courseId).toBe(1)
      expect(detail.title).toBe('短视频运营实战课')
      expect(detail.chapterCount).toBe(6)
      expect(detail.totalLessons).toBeGreaterThan(0)
    })

    it('应包含6个章节', () => {
      expect(detail.chapters).toHaveLength(6)
    })

    it('每个章节应包含课时列表', () => {
      detail.chapters.forEach(chapter => {
        expect(chapter.lessons.length).toBeGreaterThan(0)
        expect(chapter.lessonCount).toBe(chapter.lessons.length)
      })
    })

    it('章节应包含已完成数量', () => {
      detail.chapters.forEach(chapter => {
        expect(chapter.completedCount).toBeGreaterThanOrEqual(0)
        expect(chapter.completedCount).toBeLessThanOrEqual(chapter.lessonCount)
      })
    })

    it('第1章应全部已完成', () => {
      const ch1 = detail.chapters[0]
      expect(ch1.completedCount).toBe(ch1.lessonCount)
      ch1.lessons.forEach(lesson => {
        expect(lesson.completed).toBe(true)
      })
    })

    it('应包含笔记数据', () => {
      expect(detail.notes).toHaveLength(2)
      expect(detail.notes[0].content).toBeTruthy()
      expect(detail.notes[0].author).toBeTruthy()
    })

    it('应包含问答数据', () => {
      expect(detail.qas).toHaveLength(2)
      expect(detail.qas[0].question).toBeTruthy()
      expect(detail.qas[0].answers.length).toBeGreaterThan(0)
    })

    it('应包含课程资料', () => {
      expect(detail.materials).toHaveLength(5)
      detail.materials.forEach(m => {
        expect(m.name).toBeTruthy()
        expect(m.type).toBeTruthy()
        expect(m.size).toBeTruthy()
      })
    })

    it('应包含学习统计数据', () => {
      expect(detail.learningStats.totalHours).toBeGreaterThan(0)
      expect(detail.learningStats.streakDays).toBeGreaterThan(0)
      expect(detail.learningStats.accuracyRate).toBeGreaterThan(0)
    })

    it('应包含推荐课程', () => {
      expect(detail.recommendCourses.length).toBeGreaterThan(0)
      detail.recommendCourses.forEach(c => {
        expect(c.id).toBeTruthy()
        expect(c.title).toBeTruthy()
        expect(c.price).toBeGreaterThan(0)
      })
    })

    it('应包含证书信息', () => {
      expect(detail.certificate).toBeDefined()
      expect(detail.certificate.title).toContain('结业证书')
    })

    it('进度百分比应在0-100范围内', () => {
      expect(detail.progressPercent).toBeGreaterThanOrEqual(0)
      expect(detail.progressPercent).toBeLessThanOrEqual(100)
    })

    it('已完成课时数应小于等于总课时数', () => {
      expect(detail.completedLessons).toBeLessThanOrEqual(detail.totalLessons)
    })

    it('不存在的课程应返回404', async () => {
      const res = await fetchCourseLearningDetail(99999)
      expect(res.code).toBe(404)
      expect(res.data).toBeNull()
    })
  })

  describe('completeLesson', () => {
    it('应成功标记课时为已完成', async () => {
      // 第3章第4课（id=18）未完成
      const res = await completeLesson(1, 3, 18)
      expect(res.code).toBe(200)
    })

    it('不存在的章节应返回404', async () => {
      const res = await completeLesson(1, 999, 1)
      expect(res.code).toBe(404)
    })

    it('不存在的课时应返回404', async () => {
      const res = await completeLesson(1, 1, 999)
      expect(res.code).toBe(404)
    })
  })

  describe('addNote', () => {
    it('应成功添加笔记', async () => {
      const content = '测试笔记内容'
      const res = await addNote(1, content)
      expect(res.code).toBe(200)
      expect(res.data?.content).toBe(content)
      expect(res.data?.isMine).toBe(true)
    })
  })

  describe('addQA', () => {
    it('应成功添加问答', async () => {
      const question = '这是一个测试问题'
      const res = await addQA(1, question)
      expect(res.code).toBe(200)
      expect(res.data?.question).toBe(question)
      expect(res.data?.asker).toBe('我')
    })
  })
})

describe('学习中心 API', () => {
  describe('fetchMyCourses', () => {
    it('应返回课程列表', async () => {
      const res = await fetchMyCourses()
      expect(res.code).toBe(200)
      expect(res.data.length).toBeGreaterThan(0)
    })

    it('应支持按状态筛选 - 学习中', async () => {
      const res = await fetchMyCourses('learning')
      expect(res.code).toBe(200)
      res.data.forEach(c => {
        expect(c.status).toBe('learning')
      })
    })

    it('应支持按状态筛选 - 已完成', async () => {
      const res = await fetchMyCourses('completed')
      expect(res.code).toBe(200)
      res.data.forEach(c => {
        expect(c.status).toBe('completed')
      })
    })

    it('all 应返回全部课程', async () => {
      const res = await fetchMyCourses('all')
      expect(res.code).toBe(200)
      expect(res.data.length).toBeGreaterThan(0)
    })
  })

  describe('fetchLearningStats', () => {
    it('应返回学习统计数据', async () => {
      const res = await fetchLearningStats()
      expect(res.code).toBe(200)
      expect(res.data.totalDays).toBeGreaterThan(0)
      expect(res.data.totalMinutes).toBeGreaterThan(0)
      expect(res.data.streakDays).toBeGreaterThan(0)
    })
  })

  describe('fetchTodayPlans', () => {
    it('应返回今日学习计划', async () => {
      const res = await fetchTodayPlans()
      expect(res.code).toBe(200)
      expect(res.data.length).toBeGreaterThan(0)
      res.data.forEach(p => {
        expect(p.task).toBeTruthy()
        expect(p.duration).toBeGreaterThan(0)
      })
    })
  })

  describe('fetchRankings', () => {
    it('应返回排行榜数据', async () => {
      const res = await fetchRankings()
      expect(res.code).toBe(200)
      expect(res.data.length).toBe(5)
      // 验证排名顺序
      res.data.forEach((item, idx) => {
        expect(item.rank).toBe(idx + 1)
        expect(item.name).toBeTruthy()
        expect(item.hours).toBeGreaterThan(0)
      })
    })
  })

  describe('fetchAchievements', () => {
    it('应返回成就数据', async () => {
      const res = await fetchAchievements()
      expect(res.code).toBe(200)
      expect(res.data.length).toBe(8)
      res.data.forEach(a => {
        expect(a.icon).toBeTruthy()
        expect(a.name).toBeTruthy()
        expect(typeof a.unlocked).toBe('boolean')
      })
    })
  })
})
