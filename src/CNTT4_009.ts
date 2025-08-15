export {};
class Used {
    id: number;
    name: string;
    email: string;
    phone: string;
    purchasedCourses: Course[];
    constructor(
        id: number,
        name: string,
        email: string,
        phone: string,
        purchasedCourses: Course[]
    ) {
        this.id = id;
        this.email = email;
        this.name = name;
        this.phone = phone;
        this.purchasedCourses = purchasedCourses;
    }
    getDetails() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            phone: this.phone,
            purchasedCourses: this.purchasedCourses,
        };
    }
    buyCourse(Course: Course) {
        let t = this.purchasedCourses.find(
            (e) => e.courseId == Course.courseId
        );
        if (t) {
            console.log("da ton tai");
        } else {
            this.purchasedCourses.push(Course);
            Course.getCourse(); // tăng số học viên khi mua
        }
    }
}
abstract class Course {
    courseId: number;
    courseName: string;
    price: number;
    duration: number;
    students: number = 0;
    constructor(
        courseId: number,
        courseName: string,
        price: number,
        duration: number
    ) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.duration = duration;
        this.price = price;
    }
    displayCourse() {
        console.log(
            `id:__${this.courseId}
                name:__${this.courseName}   
                price:__${this.price}   
                duration:__${this.duration}   
                students:__${this.students}`
        );
    }
    getCourse(discount?: number) {
        if (discount) {
            this.students += discount;
        } else {
            this.students += 1;
        }
    }
    abstract getCertificate(): void;
    abstract getRefundPolicy(): void;
}

class FreeCourse extends Course {
    getCertificate(): void {
        console.log("khong co trung chi trong khoa hoc nay");
    }
    getRefundPolicy(): void {
        console.log("khóa học miễn phí");
    }
}
class PaidCourse extends Course {
    getCertificate(): void {
        console.log("ban da nhan chung chi");
    }
    getRefundPolicy(): void {
        console.log("hoan tien nếu time <2h");
    }
}

type Discount = {
    code: string;
    CacheValue: number;
};

class CourseManager {
    courses: Course[] = [];
    users: Used[] = [];
    discounts: Discount[] = [];

    setCourse_id() {
        return this.courses.length == 0
            ? 1
            : this.courses[this.courses.length - 1].courseId + 1;
    }
    addCourse(
        type: string,
        courseName: string,
        coursePrice: number,
        courseDuration: number
    ) {
        if (type === "free") {
            const temp = new FreeCourse(
                this.setCourse_id(),
                courseName,
                coursePrice,
                courseDuration
            );
            this.courses.push(temp);
        } else if (type === "Paid") {
            const temp = new PaidCourse(
                this.setCourse_id(),
                courseName,
                coursePrice,
                courseDuration
            );
            this.courses.push(temp);
        }
    }

    setUsed_id() {
        return this.users.length === 0
            ? 1
            : this.users[this.users.length - 1].id + 1;
    }

    createUser(name: string, email: string, phone: string): void {
        const temp = new Used(this.setUsed_id(), name, email, phone, []);
        this.users.push(temp);
    }

    createNewDiscount(discountCode: string, discountValue: number): void {
        let t: Discount = {
            code: discountCode,
            CacheValue: discountValue,
        };
        this.discounts.push(t);
    }

    allused() {
        this.users.forEach((e) => console.log(e.getDetails()));
    }

    handleBuyCourse(userId: number, courseId: number): string {
        let t = this.users.findIndex((e) => e.id == userId);
        if (t == -1) {
            return "khong tim thay ng dung";
        }
        let z = this.courses.findIndex((e) => e.courseId == courseId);
        if (z == -1) {
            return "ko tim thay khoa hoc";
        }
        this.users[t].buyCourse(this.courses[z]);
        return "da them khóa học";
    }

    handleRefundCourse(userId: number, courseId: number): string {
        let t = this.users.findIndex((e) => e.id == userId);
        if (t == -1) {
            return "khong thay";
        }
        let z = this.courses.findIndex((e) => e.courseId == courseId);
        if (z == -1) {
            return "khong co khoa hoc";
        }
        let tempIndex = this.users[t].purchasedCourses.findIndex(
            (e) => e.courseId == courseId
        );
        if (tempIndex == -1) {
            return "nguoi dung chua mua khoa hoc nay";
        }
        this.users[t].purchasedCourses.splice(tempIndex, 1);
        this.courses[z].students -= 1;
        return "da xu li yeu cau hoan tien";
    }

    listCourses(numOfStudents?: number): void {
        let arr =
            numOfStudents === undefined
                ? this.courses
                : this.courses.filter((e) => e.students == numOfStudents);
        if (arr.length == 0) {
            console.log(
                "khong co khoa hoc nao co " + numOfStudents + " hoc vien"
            );
            return;
        }
        arr.forEach((e) => {
            console.log(`id__${e.courseId}
                            name__${e.courseName}
                            price__${e.price}
                            duration__${e.duration}
                            students__${e.students}`);
        });
    }

    showUserInformation(email: string): void {
        let t = this.users.find((e) => e.email == email);
        if (t) {
            console.log(t.getDetails());
            t.purchasedCourses.forEach((e) => {
                e.displayCourse();
            });
        } else {
            console.log("khong tim thay nguoi dung");
        }
    }

    calculateTotalRevenue(): number {
        let cnt = 0;
        this.users.forEach((e) => {
            cnt += e.purchasedCourses.reduce((all, cur) => {
                return all + cur.price;
            }, 0);
        });
        return cnt;
    }

    giftDiscount(userId: number, discountCode: string): void {
        let t = this.users.findIndex((e) => e.id == userId);
        if (t != -1) {
            let temp = this.discounts.find((e) => e.code == discountCode);
            if (!temp) {
                console.log("ko có mã giảm giá này");
                return;
            }
            this.users[t].purchasedCourses.forEach((e) => {
                e.price = e.price * (1 - temp.CacheValue / 100);
            });
        } else {
            console.log("nguoi dung khong ton tại");
            return;
        }
    }

    getCertificate(userId: string): void {
        let t = this.users.find((e) => e.id == Number(userId));
        if (!t) {
            console.log("khong tim thay nguoi dung");
            return;
        }
        t.purchasedCourses.forEach((e) => e.getCertificate());
    }

    getRefundPolicy(courseId: number): void {
        let t = this.courses.find((e) => e.courseId == courseId);
        if (!t) {
            console.log("khong hop le");
            return;
        }
        t.getRefundPolicy();
    }
}

//khóa học tan
const tan = new CourseManager();

//thêm người dùng
tan.createUser("tan", "tan1@gmail.com", "1234567890");
tan.createUser("tan2", "tan2@gmail.com", "1234567890");
tan.createUser("tan3", "tan3@gmail.com", "1234567890");
tan.createUser("tan4", "tan4@gmail.com", "1234567890");

tan.allused();

//thêm khóa học
tan.addCourse("free", "khoa1", 0, 100);
tan.addCourse("free", "khoa2", 0, 100);
tan.addCourse("free", "khoa3", 0, 100);

//in khóa học theo số lượng ng dăng kí
tan.listCourses(0);

//thêm mã giảm giá
tan.createNewDiscount("1232", 30);
tan.createNewDiscount("1234", 30);
tan.createNewDiscount("1235", 30);

//mua khóa học
console.log(tan.handleBuyCourse(1, 1));
console.log(tan.handleBuyCourse(2, 1));
console.log(tan.handleBuyCourse(3, 1));

//hoàn tiền
console.log(tan.handleRefundCourse(2, 1));

//hien thi thong tin ng dung
tan.showUserInformation("tan1@gmail.com");

//tong doanh thu
console.log("Doanh thu:", tan.calculateTotalRevenue());

//tặng mã giảm giá
tan.giftDiscount(1, "1232");

//hiển thị chính sách hoàn tièn
tan.getRefundPolicy(1);

//hiển thị chứng chỉ
tan.getCertificate("1");
