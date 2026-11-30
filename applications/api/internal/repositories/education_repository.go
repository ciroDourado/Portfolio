package repositories

import (
	"github.com/cirodourado/portfolio/applications/api/internal/models"
	"gorm.io/gorm"
)

type EducationRepository interface {
	GetAll() ([]models.Education, error)
}

type GormEducationRepository struct {
	db *gorm.DB
}

func NewGormEducationRepository(db *gorm.DB) *GormEducationRepository {
	return &GormEducationRepository{db: db}
}

func (ger *GormEducationRepository) GetAll() ([]models.Education, error) {
	var education []models.Education

	result := ger.db.Order("start_date desc, id desc").Find(&education)

	return education, result.Error
}
