package repositories

import (
	"github.com/cirodourado/portfolio/applications/api/internal/models"
	"gorm.io/gorm"
)

type CourseRepository interface {
	GetAll() ([]models.Course, error)
}

type GormCourseRepository struct {
	db *gorm.DB
}

func NewGormCourseRepository(db *gorm.DB) *GormCourseRepository {
	return &GormCourseRepository{db: db}
}

func (gcr *GormCourseRepository) GetAll() ([]models.Course, error) {
	var courses []models.Course

	result := gcr.db.Order("completed_at desc nulls first, id desc").Find(&courses)

	return courses, result.Error
}
