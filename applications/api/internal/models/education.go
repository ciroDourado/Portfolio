package models

import "time"

type Education struct {
	ID          uint       `gorm:"primaryKey" json:"-"`
	UUID        string     `json:"id"`
	Institution string     `json:"institution"`
	Course      string     `json:"course"`
	Description *string    `json:"description"`
	StartDate   time.Time  `json:"start_date"`
	EndDate     *time.Time `json:"end_date"`
	IsCurrent   bool       `json:"is_current"`
}

func (Education) TableName() string {
	return "education"
}
