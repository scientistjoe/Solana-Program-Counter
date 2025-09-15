use anchor_lang::prelude::*;

declare_id!("CHhmJcQ7hSxYnaaF9wVzerttzuyEvhieys99zQ7hc138");

#[program]
pub mod counter_project {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let counter_project = &mut ctx.accounts.counter_project;
        counter_project.count = 0;
        Ok(())
    }

    pub fn increment(ctx: Context<Increment>) -> Result<()> {
        let counter_project = &mut ctx.accounts.counter_project;
        counter_project.count += 1;
        Ok(())
    }
    pub fn decrement(ctx: Context<Increment>) -> Result<()> {
        let counter_project = &mut ctx.accounts.counter_project;
        counter_project.count -= 1;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(init, payer = user, space = 8 + 8)]
 pub counter_project: Account<'info, CounterProject>,

     #[account(mut)]
    pub user: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Increment<'info> {
    #[account(mut)]
    pub counter_project: Account<'info, CounterProject>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct CounterProject {
    pub count: u64,
}
 