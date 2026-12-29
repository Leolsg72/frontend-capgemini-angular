import { Component, inject, OnInit } from "@angular/core";
import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import { UserService } from '../../../services/user.service';
import { UserCreationDto } from "../../../models/creation-dto/user-create.dto";
import { User } from "../../../models/user";
import { Reservation } from "../../../models/reservation";
import { Role } from "../../../models/role";

import { ActivatedRoute, Router } from "@angular/router";

@Component({
    selector: 'app-user-form',
    imports: [ReactiveFormsModule],
    templateUrl: './user-form.component.html',
    styleUrl: './user-form.component.css',
})
export class UserFormComponent implements OnInit {
    private fb = inject(FormBuilder);
    private userService = inject(UserService);
    private route = inject(ActivatedRoute);
    private router = inject(Router)

    //Id of the User to modify
    //If null we are in creation mode
    userId: number | null = null;

    //Regex for the password : at least one lowercase, one uppercase, one digit, one special character and at least one element in the password
    private readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`]).+$/;

    //Form
    userForm = this.fb.nonNullable.group({
        firstName: ['', Validators.required],

        lastName: ['', Validators.required],

        email: ['', [Validators.required, Validators.email]],

        username: ['', Validators.required],

        role : [Role.ROLE_USER, [Validators.required]],

        password: ['', [Validators.required,
          Validators.minLength(8),
          Validators.maxLength(100),
          Validators.pattern(this.passwordPattern)]],

        reservations: this.fb.nonNullable.control<Reservation[]>([])
    })

    ngOnInit(): void {
        // look for id in the url
        const id = this.route.snapshot.paramMap.get('id');

        if (id !== null) {
            this.userId = Number(id);

            //getter the information of the user about to be modify
            this.userService.getById(this.userId).subscribe(
                user => {
                    //fil the form
                    this.userForm.patchValue({
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
                        username: user.username,
                        password: user.password,
                        role: user.role,
                        reservations: user.reservations
                    });
                }
            );
        }
    }

    // Function called when form validated
    submit(): void {
        if (this.userForm.invalid) {
            this.userForm.markAllAsTouched();
            return;
        }

        // Retrieves the value from the form
        const values = this.userForm.getRawValue();

        if (this.userId === null) {
            // Creation
            const dto: UserCreationDto = values;

            this.userService.create(dto).subscribe(() => {
                this.router.navigate(['/user/list']);
            });
        } else {
            // Update
            const dto: User = {
                id: this.userId,
                // j'ai rajouté le role en brut ici pour que ca fonctionne chez moi
                // mais il faudrait mettre un truc qui permet à l'admin de choisir le role user ou admin à la création/update
                role: "ROLE_USER",
                ...values
            };

            this.userService.update(this.userId, dto).subscribe(() => {
                this.router.navigate(['/user/list'])
            })
        }
    }
}
